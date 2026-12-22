/**
 * Social proof (design-system §9.8): REAL DATA ONLY. The section is hidden on production until
 * these are filled. TODO(content): numbers from past events, and testimonials with permission.
 */
export type Stat = { value: number; suffix?: string; label: string };
export type Testimonial = { quote: string; name: string; context: string };

export const STATS: readonly Stat[] = [];
export const TESTIMONIALS: readonly Testimonial[] = [];
