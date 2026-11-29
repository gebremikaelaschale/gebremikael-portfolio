const passwordCategories = [
  /[a-z]/,
  /[A-Z]/,
  /[0-9]/,
  /[^A-Za-z0-9]/,
];

export function getAdminPasswordIssues(password: string): string[] {
  const issues: string[] = [];
  if ([...password].length < 12) {
    issues.push("Use at least 12 characters.");
  }
  if (passwordCategories.filter((pattern) => pattern.test(password)).length < 3) {
    issues.push("Use at least three of: lowercase, uppercase, number, symbol.");
  }
  if (password.length > 256) {
    issues.push("Use no more than 256 characters.");
  }
  return issues;
}

export function isStrongAdminPassword(password: string): boolean {
  return getAdminPasswordIssues(password).length === 0;
}
