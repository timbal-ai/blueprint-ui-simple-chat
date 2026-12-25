/** How a signed-in person is called: their name, else their email. A session may bring neither, then it is "". */
export const personName = (user?: { user_name?: string | null; user_email?: string | null } | null) => user?.user_name?.trim() || user?.user_email?.trim() || "";
