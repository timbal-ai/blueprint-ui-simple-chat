import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";

/** Keep the confirmation open for retry, without clearing the draft. */
export async function commit(action: () => void | Promise<void>) {
  try {
    await action();
  } catch (error) {
    toast.error(words.confirm.failed);
    throw error;
  }
}
