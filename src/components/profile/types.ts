/**
 * Shared types for the profile shell used by student, tutor, and counsellor profiles.
 *
 * ProfileTab — a workspace tab such as Profile, Session, Subscription, or Setting.
 * ProfileSectionLink — one entry in the section bar (Basic, Academic, Address, and so on).
 * ProfileAction — an icon button on the identity card, such as Call, Email, or Sessions.
 * ProfileQuickInfo — one Quick Info row. Set status when the value is an account state; active paints it green.
 */
export interface ProfileTab {
  value: string;
  title: string;
  icon: string;
}

export interface ProfileSectionLink {
  key: string;
  title: string;
}

export interface ProfileAction {
  label: string;
  icon: string;
  disabled?: boolean;
  run: () => void;
}

export interface ProfileQuickInfo {
  label: string;
  value: string;
  status?: boolean;
  active?: boolean;
  color?: string;
}
