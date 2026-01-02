// utils/fileName.ts
export function safeFileName(title: string): string {
    // Replace any character that is not a letter, number, dot, underscore or dash with underscore
    return title.replace(/[^a-zA-Z0-9._-]/g, '_');
  }