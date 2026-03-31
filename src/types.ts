export type UserRole = 'student' | 'warden';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  gender?: string;
  regNo?: string;
  year?: string;
  course?: string;
  section?: string;
  mobile?: string;
  block?: string;
  room?: string;
  wardenEmail?: string;
  createdAt: string;
}

export type ComplaintStatus = 'new' | 'pending' | 'resolved';
export type ComplaintUrgency = 'low' | 'medium' | 'high' | 'critical';

export interface Complaint {
  id: string;
  complaintId: string;
  studentId: string;
  category: string;
  urgency: ComplaintUrgency;
  description: string;
  attachments: string[];
  status: ComplaintStatus;
  isAnonymous: boolean;
  wardenId: string;
  createdAt: string;
  updatedAt: string;
  studentName?: string; // Denormalized for convenience
}

export interface ComplaintUpdate {
  id: string;
  complaintId: string;
  authorId: string;
  authorRole: UserRole;
  text: string;
  attachments: string[];
  createdAt: string;
}

export const WARDENS = [
  { name: "Warden Block A (Boys)", email: "blockaboys@gmail.com", password: "babhostel11", mobile: "9876543210", block: "block-A", uid: "warden_ab" },
  { name: "Warden Block B (Boys)", email: "blockbboys@gmail.com", password: "bbbhostel21", mobile: "9876543211", block: "block-B", uid: "warden_bb" },
  { name: "Warden Block A (Girls)", email: "blockagirls@gmail.com", password: "baghostel12", mobile: "9876543212", block: "block-A", uid: "warden_ag" },
  { name: "Warden Block B (Girls)", email: "blockbgirls@gmail.com", password: "bbghostel22", mobile: "9876543213", block: "block-B", uid: "warden_bg" },
];

export const COURSES = [
  "Artificial Intelligence and Data Science [AIDS]",
  "Artificial Intelligence and Machine Learning [AIML]",
  "Civil Engineering",
  "Computer Science and Business System [CSBS]",
  "Computer Science and Design [CSD]",
  "Computer Science and Engineering [CSE]",
  "Electronics and Communication Engineering [ECE]",
  "Electrical and Electronics Engineering [EEE]",
  "Information Technology [IT]",
  "Mechanical Engineering",
  "Computer Science and Information Technology [CSIT]",
  "Bachelor of Business Administration [BBA]"
];

export const CATEGORIES = [
  "wifi", "electrical", "plumbing", "furniture", "water&sanitation", "mess/food", "security", "discipline", "ragging", "housekeeping", "financial", "others"
];
