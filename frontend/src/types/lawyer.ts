export interface LawyerSignupFormData {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  city: string;
  email: string;
  cnicNumber: string;
  licenseNumber: string;
  experience: string;
  practiceArea: string;
  password: string;
  confirmPassword: string;
  cnicPicture: string;
  licensePicture: string;
  terms: boolean;
}

// Extended type for lawyer signup that supports File objects
export interface LawyerSignupFormDataWithFiles extends Omit<LawyerSignupFormData, 'cnicPicture' | 'licensePicture'> {
  cnicPicture: string | File;
  licensePicture: string | File;
}

export interface LawyerSignupData {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  city: string;
  email: string;
  cnicNumber: string;
  licenseNumber: string;
  experience: string;
  practiceArea: string;
  password: string;
  cnicPicture: string;
  licensePicture: string;
  terms: boolean;
}

export interface LawyerUser {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  city: string;
  email: string;
  cnicNumber: string;
  licenseNumber: string;
  experience: string;
  practiceArea: string;
  cnicPicture?: string;
  licensePicture?: string;
  isVerified?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LawyerProfile extends LawyerUser {
  bio?: string;
  specializations?: string[];
  education?: string[];
  certifications?: string[];
  rating?: number;
  totalCases?: number;
  profilePicture?: string;
}

export interface PracticeArea {
  id: string;
  name: string;
  description?: string;
}