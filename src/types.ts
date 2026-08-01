export type UserRole = 'admin' | 'affiliate' | 'applicant';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  referralCode?: string;
  affiliateLink?: string;
  password?: string; // Stored as per user request for admin visibility
  clicks?: number;
  createdAt: any;
}

export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  propertyType: string;
  budget: string;
  bedBath: string;
  desiredCity: string;
  desiredState: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  referralCode?: string;
  adminReason?: string;
  createdAt: any;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  attachment?: string;
  timestamp: any;
  read: boolean;
}
