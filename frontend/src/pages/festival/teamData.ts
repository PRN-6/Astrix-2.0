export interface TeamMember {
  id: string;
  name: string;
  role: string;
  initials: string;
  /**
   * Drop portrait photos into `frontend/public/images/team/<id>.webp` (or .jpg/.png)
   * and uncomment/set this path, e.g. `/images/team/bruce-mathew.webp`.
   */
  photo?: string;
}

export interface TeamSection {
  id: string;
  title: string;
  members: readonly TeamMember[];
  /** Number of honest "To be announced" placeholder frames shown while empty. */
  placeholderCount?: number;
}

export const TEAM_SECTIONS: readonly TeamSection[] = [
  {
    id: 'hod',
    title: 'HOD',
    members: [
      {
        id: 'bruce-mathew',
        name: 'Dr. Bruce Mathew',
        role: 'HOD, MCA',
        initials: 'BM',
      },
      {
        id: 'prameela-s-shetty',
        name: 'Dr. Prameela S Shetty',
        role: 'HOD, MBA',
        initials: 'PS',
      },
    ],
  },
  {
    id: 'faculty-coordinators',
    title: 'Faculty Coordinators',
    members: [],
    placeholderCount: 2,
  },
  {
    id: 'student-coordinators',
    title: 'Student Coordinators',
    members: [],
    placeholderCount: 2,
  },
  {
    id: 'tech-design-team',
    title: 'Tech & Design Team',
    members: [],
    placeholderCount: 2,
  },
];
