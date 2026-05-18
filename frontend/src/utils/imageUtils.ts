// Helper function to construct image URLs from backend
export const getImageUrl = (filename: string): string => {
  if (!filename) return '';
  
  // Check if it's already a full URL
  if (filename.startsWith('http')) return filename;
  
  // If it's a local path, extract just the filename
  const cleanFilename = filename.split(/[\/\\]/).pop() || filename;
  
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
  return `${baseUrl}/uploads/${cleanFilename}`;
};

// Helper function for default profile image
export const getProfileImageUrl = (imageUrl?: string): string => {
  if (imageUrl) return getImageUrl(imageUrl);
  return '/profileImg/no_profile_photo.jpg'; // fallback to local default
};