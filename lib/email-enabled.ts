import "server-only";

export const emailEnabled = () => Boolean(process.env.EMAIL_ENABLED !== "false" && process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
