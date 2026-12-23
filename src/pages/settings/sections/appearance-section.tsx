import { useTheme } from "@/lib/theme";
import { SettingsItem } from "@/pages/settings/settings-parts";
import { SettingsGroup } from "@/house/controls/settings-row";
import { ThemeToggle } from "@/stacks/ui/theme-toggle";
import { words } from "@/house/locale";

/** How the app looks on this device. Applies at once and is remembered by the browser: nothing to save. */
export function AppearanceSection() {
  const { mode, setMode } = useTheme();
  return (
    <SettingsGroup title={words.settings.appearance.title} description={words.settings.appearance.description} className="max-w-none!">
      <SettingsItem label={words.settings.appearance.theme}>
        <ThemeToggle content="labels" value={mode} onValueChange={setMode} aria-label={words.settings.appearance.theme} />
      </SettingsItem>
    </SettingsGroup>
  );
}
