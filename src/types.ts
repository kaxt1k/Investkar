/**
 * Venturize Type Definitions
 */

export type UserRole = 'ADMIN' | 'FOUNDER' | 'INVESTOR';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
  bio?: string;
  avatarUrl?: string;
}

export interface StartupMedia {
  type: 'IMAGE' | 'VIDEO';
  url: string;
  title?: string;
}

export interface Startup {
  id: string;
  founderId: string;
  companyName: string;
  pitch: string;
  industry: string; // e.g., 'Fintech', 'SaaS', 'Health'
  fundingStage: 'PRE_SEED' | 'SEED' | 'SERIES_A' | 'SERIES_B' | 'LATE_STAGE';
  valuation: number;
  ask: number;
  financials: string;
  deckUrl?: string;
  videoUrl?: string;
  logoUrl?: string;
  mediaGallery?: StartupMedia[];
  
  // New metrics for FOMO and performance
  viewCount: number;
  shortlistCount: number;
  upvotes: number;
  
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  startupId: string;
  name: string;
  type: 'TAX' | 'GST' | 'CAP_TABLE' | 'DECK' | 'OTHER';
  url: string;
  isSensitive: boolean;
  status: 'PENDING' | 'APPROVED'; // For sensitive docs
  createdAt: string;
}

export interface TermSheet {
  id: string;
  dealId: string;
  preMoneyValuation: number;
  investmentAmount: number;
  equityOffered: number;
  investorRights: string[];
  founderRights: string[];
  status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED';
  updatedAt: string;
}

export interface DueDiligenceStep {
  id: string;
  title: string;
  description: string;
  category: 'LEGAL' | 'FINANCIAL' | 'TEAM' | 'PRODUCT';
  status: 'TODO' | 'IN_PROGRESS' | 'VERIFIED' | 'FAILED';
}

export interface Syndicate {
  id: string;
  dealId: string;
  targetAmount: number;
  minCommitment: number;
  participants: {
    investorId: string;
    amount: number;
    committedAt: string;
  }[];
  status: 'OPEN' | 'CLOSED';
}

export interface InvestorProfile extends UserProfile {
  preferredSectors: string[];
  maxValuation?: number;
  minFundingStage?: string;
}

export interface Favorite {
  investorId: string;
  startupId: string;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export interface Idea {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
  role: UserRole;
}

export interface DealRoom {
  id: string;
  startupId: string;
  investorId: string;
  founderId: string;
  status: 'NEGOTIATING' | 'DUE_DILIGENCE' | 'FUNDED' | 'PASSED';
  messages: Message[];
  
  // New DealRoom Features
  documents: Document[];
  dueDiligence: DueDiligenceStep[];
  termSheet?: TermSheet;
  syndicate?: Syndicate;
  
  totalCommittedCapital?: number;
  updatedAt: string;
}
