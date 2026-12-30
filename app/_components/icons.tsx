const Icon = ({ d }: { d: string }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true">
    <path d={d} />
  </svg>
);

export const EditIcon = () => <Icon d="M3.5 16.5l.8-3.6 9-9 2.8 2.8-9 9zM11.4 5.8l2.8 2.8" />;

export const TrashIcon = () => (
  <Icon d="M3.5 5.5h13M8 5.5V3.7h4v1.8M5.2 5.5l.7 11h8.2l.7-11M8.4 8.6v5M11.6 8.6v5" />
);

export const CrossIcon = () => <Icon d="M5 5l10 10M15 5L5 15" />;
