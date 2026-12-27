/** The signup form only exists when there is somewhere for an address to go. */
export const newsletterEnabled = Boolean(process.env.RESEND_API_KEY && process.env.RESEND_AUDIENCE_ID);
