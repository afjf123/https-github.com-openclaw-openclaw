function normalizeConversationId(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed || undefined;
}

function resolvePrefixedConversationId(
  target: string,
  prefixes: readonly string[],
): string | undefined {
  for (const prefix of prefixes) {
    if (!target.startsWith(prefix)) {
      continue;
    }
    const conversationId = normalizeConversationId(target.slice(prefix.length));
    if (conversationId) {
      return conversationId;
    }
  }
  return undefined;
}

export function resolveConversationIdFromTargets(params: {
  threadId?: string | number;
  targets: Array<string | undefined | null>;
}): string | undefined {
  const threadId =
    params.threadId != null ? normalizeConversationId(String(params.threadId)) : undefined;
  if (threadId) {
    return threadId;
  }

  for (const rawTarget of params.targets) {
    const target = normalizeConversationId(rawTarget);
    if (!target) {
      continue;
    }
    const prefixedConversationId = resolvePrefixedConversationId(target, ["channel:", "room:"]);
    if (prefixedConversationId) {
      return prefixedConversationId;
    }
    const mentionMatch = target.match(/^<#(\d+)>$/);
    if (mentionMatch?.[1]) {
      return mentionMatch[1];
    }
    if (/^\d{6,}$/.test(target)) {
      return target;
    }
  }

  return undefined;
}
