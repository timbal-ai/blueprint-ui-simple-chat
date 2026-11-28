import { FormSection } from "@/blocks/form-section/form-section";
import { useTheme, type ThemeMode } from "@/lib/theme";
import { Field } from "@/ui/field";
import { SegmentedControl } from "@/ui/segmented-control";

const THEMES: { value: ThemeMode; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

/** How the app looks on this device. Applies at once and is remembered by the browser: nothing to save. */
export function AppearanceSection() {
  const { mode, setMode } = useTheme();
  return (
    <FormSection title="Appearance" description="Applies to this browser">
      <Field label="Theme" layout="inline">
        <SegmentedControl label="Theme" value={mode} onChange={setMode} options={THEMES} />
      </Field>
    </FormSection>
  );
}
