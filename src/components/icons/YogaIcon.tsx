import type { SVGProps } from 'react';

export function YogaIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
      <path d="M12 12m-3 0a3 3 0 106 0 3 3 0 10-6 0" />
      <path d="M12 2v3" />
      <path d="M12 19v3" />
      <path d="M2 12h3" />
      <path d="M19 12h3" />
      <path d="M4.929 4.929l2.121 2.121" />
      <path d="M16.95 16.95l2.121 2.121" />
      <path d="M4.929 19.071l2.121-2.121" />
      <path d="M16.95 7.05l2.121-2.121" />
    </svg>
  );
}
