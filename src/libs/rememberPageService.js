import { STOKEY_SETTING } from "../config";
import { getEnabledApis } from "./apiSelection";
import { normalizeStoredSetting, saveEdit } from "./storage";
import { trySyncSetting } from "./sync";

/** Record only an explicit, enabled page translation service. */
export async function rememberPageService(slug) {
  const result = await saveEdit(STOKEY_SETTING, (previous) => {
    const current = normalizeStoredSetting(previous);
    // 以写入事务中的最新设置为准，避免旧弹窗在用户关闭选项后继续写入。
    if (
      !current.rememberLastPageService ||
      !getEnabledApis(current.transApis).some((api) => api.apiSlug === slug) ||
      current.lastPageServiceSlug === slug
    )
      return previous;
    return { ...previous, lastPageServiceSlug: slug };
  });
  if (result.changed) void trySyncSetting();
  return result;
}
