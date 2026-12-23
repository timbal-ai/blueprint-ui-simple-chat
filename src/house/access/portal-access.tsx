import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { toast } from "@/house/controls/toast";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Input } from "@/stacks/ui/input";
import { Frame } from "./frame";
import { passwordChecks, useAction, validCode, validEmail, type Action, type Choice } from "./model";

type Result = void | Promise<void>;
type Providers = { providers: readonly Choice[]; onProvider: (id: string) => Result };
export type PortalAccessProps =
  | ({ mode: "sign-in"; accounts: readonly string[]; onSignIn: (email: string, password: string) => Result } & Providers)
  | ({ mode: "sign-up"; onRegister: (name: string, email: string, password: string) => Result } & Providers)
  | { mode: "two-factor-verify"; onVerify: (code: string, trust: boolean) => Result; onResend: Action; cooldown?: number }
  | { mode: "reset-password"; onSend: (email: string) => Result; onCheck: (code: string) => Result; onChange: (password: string) => Result }
  | { mode: "sso-sign-in"; onDiscover: (email: string) => Choice | Promise<Choice>; onContinue: (provider: string, email: string) => Result; onPasskey: Action; onLink: (email: string) => Result }
  | { mode: "accept-invite"; workspace: string; inviter: string; members: readonly Choice[]; onJoin: Action };

/**
 * Presentational callbacks for a client portal whose API owns its accounts,
 * never product authentication (the platform's). The API binds reset steps
 * to the same transaction. No password or code enters application state.
 */
export function PortalAccess(props: PortalAccessProps) {
  return <PortalForm key={props.mode} {...props} />;
}

function PortalForm(props: PortalAccessProps) {
  const { portal: say, common } = words.work.access;
  const { busy, error, run } = useAction();
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [provider, setProvider] = useState<Choice>();
  const [trust, setTrust] = useState(false);
  const [checks, setChecks] = useState(() => passwordChecks(""));
  const [attempt, setAttempt] = useState(false);
  const [missing, setMissing] = useState(true);
  const [inbox, setInbox] = useState(false);
  const [confirm, setConfirm] = useState<"main" | "link" | "resend">();
  const secret = useRef<HTMLInputElement>(null);
  const verify = props.mode === "two-factor-verify";
  const cooldown = verify ? props.cooldown ?? 30 : 0;
  const [seconds, setSeconds] = useState(cooldown);
  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((n) => n - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  if (inbox) return <Frame narrow title={say.inbox}><p role="status">{email}</p></Frame>;
  const reset = props.mode === "reset-password";
  const register = props.mode === "sign-up";
  const login = props.mode === "sign-in";
  const company = props.mode === "sso-sign-in";
  const invite = props.mode === "accept-invite";
  const code = verify || (reset && step === 1);
  const fresh = register || (reset && step === 2);
  const showEmail = login || register || (reset && step === 0) || (company && !provider);
  const title = login ? say.signIn : register ? say.signUp : invite ? props.workspace : reset ? say.reset : company ? say.company : say.verify;
  const act = invite ? say.join : login || register ? title : reset && !step ? say.send : reset && fresh ? say.change : provider ? say.proceed(provider.label) : common.next;
  const address = email.trim();
  const failure = code ? say.retry : login ? say.failed : words.confirm.failed;
  const needsConfirm = register || invite || (reset && !code);

  async function submit() {
    const value = () => secret.current?.value ?? "";
    switch (props.mode) {
      case "sign-in": await props.onSignIn(address, value()); break;
      case "sign-up": await props.onRegister(name.trim(), address, value()); setInbox(true); break;
      case "accept-invite": await props.onJoin(); break;
      case "two-factor-verify": await props.onVerify(value(), trust); break;
      case "sso-sign-in":
        if (provider) await props.onContinue(provider.id, address);
        else setProvider(await props.onDiscover(address));
        break;
      case "reset-password":
        if (step === 0) await props.onSend(address);
        else if (step === 1) await props.onCheck(value());
        else await props.onChange(value());
        if (step < 2) setStep(step + 1);
        break;
    }
    if (secret.current) secret.current.value = "";
    setMissing(true);
    setChecks(passwordChecks(""));
    setAttempt(false);
  }

  function proceed() {
    setAttempt(true);
    if ((showEmail && !validEmail(address)) || (register && !name.trim())) return;
    if (secret.current && (code ? !validCode(secret.current.value) : !secret.current.value || (fresh && !passwordChecks(secret.current.value).every(Boolean)))) {
      setMissing(true);
      secret.current.focus();
      return;
    }
    if (needsConfirm) setConfirm("main");
    else void run(submit, failure);
  }
  const confirmAct = confirm === "link" ? say.link : confirm === "resend" ? say.resend : act;
  return (
    <Frame narrow title={title} detail={invite ? say.invited(props.inviter) : verify ? say.app : reset ? `${num(step + 1)} / ${num(3)}${step ? ` · ${address}` : ""}` : company && provider ? address : undefined}>
      <form className="grid min-w-0 gap-3" method="post" noValidate onSubmit={(event) => { event.preventDefault(); if (!busy) proceed(); }}>
        {(login || register) && props.providers.map((item) =>
          <Button key={item.id} variant="outline" disabled={busy} onClick={() => void run(() => props.onProvider(item.id))}>{say.proceed(item.label)}</Button>)}
        {register && <Input label={say.name} autoComplete="name" value={name} onValueChange={setName} disabled={busy} error={attempt && !name.trim() ? say.needed : undefined} />}
        {showEmail && <Input label={say.email} type="email" autoComplete={register ? "email" : "username"} value={email} disabled={busy}
          onValueChange={setEmail} error={attempt && !validEmail(address) ? say.valid : undefined} />}
        {(login || fresh || code) && (
          // Input keeps its own React copy, so credentials use only an uncontrolled DOM field.
          <label key={step} className="grid gap-1.5 text-sm font-medium">
            {code ? say.code : fresh ? say.fresh : say.password}
            <input ref={secret} type={code ? "text" : "password"} autoComplete={code ? "one-time-code" : fresh ? "new-password" : "current-password"}
              inputMode={code ? "numeric" : undefined} required disabled={busy} aria-invalid={attempt && missing}
              className="form-line min-w-0 rounded-lg border border-hairline bg-card font-normal outline-none focus:border-brand aria-invalid:border-destructive"
              onPaste={(event) => {
                if (!code) return;
                const digits = event.clipboardData.getData("text").replace(/[\s-]/g, "");
                if (!validCode(digits)) return;
                event.preventDefault();
                event.currentTarget.value = digits;
                setMissing(false);
              }}
              onInput={(event) => {
                const value = event.currentTarget.value;
                setMissing(code ? !validCode(value) : !value);
                if (fresh) setChecks(passwordChecks(value));
              }} />
            {attempt && missing && !fresh && <span role="alert" className="text-xs text-destructive">{code ? say.invalid : say.needed}</span>}
          </label>
        )}
        {fresh && <ul aria-live="polite" className="flex flex-wrap gap-x-3 gap-y-1 text-xs">{say.rules.map((rule, index) =>
          <li key={rule} className={checks[index] ? "text-ink" : attempt ? "text-destructive" : "text-ink-secondary"}>{checks[index] ? "✓" : "·"} {rule}</li>)}</ul>}
        {verify && <Checkbox label={say.trust} checked={trust} onCheckedChange={setTrust} disabled={busy} />}
        {invite && props.members.length > 0 && <div className="grid gap-2"><p className="text-xs text-ink-secondary">{say.members}</p>
          {props.members.map((member) => <div key={member.id} className="flex items-center gap-2"><Avatar name={member.label} size="sm" />{member.label}</div>)}</div>}
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <Button type="submit" disabled={busy}>{act}</Button>
        {verify && <Button variant="ghost" disabled={busy || seconds > 0} onClick={() => setConfirm("resend")}>{seconds > 0 ? `${say.wait} ${num(seconds)} s` : say.resend}</Button>}
        {company && <>
          {provider && <Button variant="ghost" disabled={busy} onClick={() => setProvider(undefined)}>{common.back}</Button>}
          <Button variant="outline" disabled={busy} onClick={() => void run(props.onPasskey)}>{say.passkey}</Button>
          <Button variant="ghost" disabled={busy} onClick={() => validEmail(address) ? setConfirm("link") : setAttempt(true)}>{say.link}</Button>
        </>}
        {login && props.accounts.length > 0 && <div className="grid gap-1 border-t border-hairline pt-3">
          <p className="text-xs text-ink-secondary">{say.remembered}</p>
          {props.accounts.map((account) => <Button key={account} variant="ghost" disabled={busy} className="h-auto min-h-11 justify-start whitespace-normal"
            onClick={() => { setEmail(account); if (secret.current) { secret.current.value = ""; secret.current.focus(); } setAttempt(false); }}>{account}</Button>)}
        </div>}
      </form>
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(undefined)} act={confirmAct} title={`${confirmAct}?`} description={invite ? props.workspace : address || undefined}
        onConfirm={() => run(async () => {
          if (company && confirm === "link") { await props.onLink(address); setInbox(true); }
          else if (verify && confirm === "resend") { await props.onResend(); setSeconds(cooldown); toast.success(say.sent); }
          else await submit();
        }, failure, true)} />
    </Frame>
  );
}
