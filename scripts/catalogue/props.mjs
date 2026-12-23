import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const ts = createRequire(join(ROOT, "package.json"))("typescript");

const pascal = (slug) => slug.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");

/** Whole declarations, including unions and nested shapes that contain semicolons. */
export function modelTypes(file, code) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
  return source.statements
    .filter((node) => (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) && (ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Export))
    .map((node) => node.getFullText(source).trim())
    .join("\n\n");
}

/**
 * What a component file exports, the props its component cannot render
 * without, and those props as they are written (with every local type they
 * mention), for the catalogue and `stacks:show`. `name` picks the component
 * when the file's default export or its slug's name is not the one meant.
 */
export function analyse(slug, code, name) {
  const source = ts.createSourceFile(`${slug}.tsx`, code, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
  const types = new Map();
  const components = [];
  let defaultExport = null;
  const modifiers = (node) => ts.getCombinedModifierFlags(node);
  const exported = (node) => (modifiers(node) & ts.ModifierFlags.Export) !== 0;

  for (const node of source.statements) {
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) {
      types.set(node.name.text, node);
    } else if (ts.isFunctionDeclaration(node) && node.name && exported(node)) {
      if (/^[A-Z]/.test(node.name.text)) components.push({ name: node.name.text, node });
      if (modifiers(node) & ts.ModifierFlags.Default) defaultExport = node.name.text;
    } else if (ts.isVariableStatement(node) && exported(node)) {
      for (const declaration of node.declarationList.declarations) {
        if (!ts.isIdentifier(declaration.name) || !/^[A-Z][a-z]/.test(declaration.name.text)) continue;
        const init = declaration.initializer;
        const fn = init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init) ? init : ts.isCallExpression(init) ? init.arguments.find((arg) => ts.isArrowFunction(arg) || ts.isFunctionExpression(arg)) : undefined);
        if (fn) components.push({ name: declaration.name.text, node: fn });
      }
    } else if (ts.isExportAssignment(node)) {
      defaultExport = node.expression.getText(source);
    }
  }

  /** The props a type requires, and the local types it is written with. */
  function read(typeNode, seen, used) {
    const required = [];
    if (!typeNode) return required;
    if (ts.isTypeLiteralNode(typeNode) || ts.isInterfaceDeclaration(typeNode)) {
      for (const member of typeNode.members) {
        if ((ts.isPropertySignature(member) || ts.isMethodSignature(member)) && !member.questionToken) required.push(member.name.getText(source));
      }
      if (ts.isInterfaceDeclaration(typeNode)) for (const clause of typeNode.heritageClauses ?? []) for (const type of clause.types) required.push(...read(type, seen, used));
    } else if (ts.isIntersectionTypeNode(typeNode)) {
      for (const part of typeNode.types) required.push(...read(part, seen, used));
    } else if (ts.isParenthesizedTypeNode(typeNode)) {
      required.push(...read(typeNode.type, seen, used));
    } else if (ts.isUnionTypeNode(typeNode)) {
      required.push(...read(typeNode.types[0], seen, used));
    } else if (ts.isTypeReferenceNode(typeNode) || ts.isExpressionWithTypeArguments(typeNode)) {
      const name = (typeNode.typeName ?? typeNode.expression).getText(source);
      const [first, second] = typeNode.typeArguments ?? [];
      if (name === "Partial") return required;
      if ((name === "Omit" || name === "Pick" || name === "Readonly") && first) {
        const inner = read(first, seen, used);
        const named = second?.getText(source) ?? "";
        required.push(...(name === "Omit" ? inner.filter((prop) => !named.includes(`"${prop}"`)) : name === "Pick" ? inner.filter((prop) => named.includes(`"${prop}"`)) : inner));
      } else if (types.has(name) && !seen.has(name)) {
        seen.add(name);
        used.add(name);
        const declaration = types.get(name);
        required.push(...read(ts.isInterfaceDeclaration(declaration) ? declaration : declaration.type, seen, used));
      }
    }
    return required;
  }

  const wanted = pascal(slug).toLowerCase();
  const main =
    (name && components.find((entry) => entry.name === name)) ??
    components.find((entry) => entry.name === defaultExport) ??
    components.find((entry) => entry.name.toLowerCase() === wanted) ??
    components[0];
  if (!main) return { name: null, isDefault: false, needs: [], others: [], propsText: "" };

  const param = main.node.parameters?.[0];
  const used = new Set();
  const needs = [...new Set(read(param?.type, new Set(), used))];

  // The props as they are written, with every local type they mention, for `stacks:show`.
  const wantedTypes = new Set(used);
  const collect = (node) => {
    node.forEachChild((child) => {
      if (ts.isTypeReferenceNode(child) || ts.isExpressionWithTypeArguments(child)) {
        const name = (child.typeName ?? child.expression).getText(source);
        if (types.has(name) && !wantedTypes.has(name)) {
          wantedTypes.add(name);
          collect(types.get(name));
        }
      }
      collect(child);
    });
  };
  for (const name of [...wantedTypes]) collect(types.get(name));
  if (param?.type) collect(param.type);
  const inline = param?.type && ts.isTypeLiteralNode(param.type) ? [`type ${main.name}Props = ${param.type.getText(source)};`] : [];
  const propsText = [...[...types.entries()].filter(([name]) => wantedTypes.has(name)).map(([, node]) => node.getFullText(source).trim()), ...inline].join("\n\n");

  return {
    name: main.name,
    isDefault: main.name === defaultExport,
    needs,
    others: components.filter((entry) => entry !== main).map((entry) => entry.name),
    propsText,
  };
}

/**
 * The declarations of `names` in a module that is not a component (a hook, a
 * formatter, a type): each with its doc comment, a function up to its body.
 */
export function signatures(file, code, names) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.ES2022, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out = [];
  for (const node of source.statements) {
    const declared = ts.isVariableStatement(node) ? node.declarationList.declarations.map((entry) => entry.name.getText(source)) : node.name ? [node.name.getText(source)] : [];
    if (!declared.some((entry) => names.includes(entry))) continue;
    const full = node.getFullText(source).trim();
    const body = ts.isFunctionDeclaration(node) && node.body ? node.body.getStart(source) - node.getFullStart() : null;
    const text = body !== null ? `${node.getFullText(source).slice(0, body).trim()} { … }` : full;
    out.push(text.split("\n").length > 40 ? `${text.split("\n").slice(0, 40).join("\n")}\n  …` : text);
  }
  return out.join("\n\n");
}
