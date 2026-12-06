const nettstedsrot = new URL("../../", import.meta.url);

export function ressurs(sti) {
  return new URL(sti, nettstedsrot).pathname;
}
