
// These are placeholder key, update them as per need
export const queryKeys = {
  users: {
    all: () => ['users'],
    me: () => [...queryKeys.users.all(), 'getMe'],
  },
  vaults: {
    all: () => ['vaults'],
    byUser: () => [...queryKeys.vaults.all(), 'byUser'],
  },
  chats: {
    all: () => ['chats'],
    vault: (vaultId: string) => [...queryKeys.chats.all(), 'vault', vaultId],
    byVault: (vaultId: string, query?: { status?: string; limit?: number; skip?: number }) => [
      ...queryKeys.chats.vault(vaultId),
      query,
    ],
    detail: (chatId: string) => [...queryKeys.chats.all(), 'detail', chatId],
    messages: (chatId: string) => [...queryKeys.chats.detail(chatId), 'messages'],
  },
  yoki: {
    all: () => ['yoki'],
    byVault: (vaultId: string) => [...queryKeys.yoki.all(), 'vault', vaultId],
  },
};