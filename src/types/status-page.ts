export interface StatusPage {
  id: string;
  name: string;
  slug: string;
  description: string;
  isPublic: boolean;
  monitors: string[];
  customDomain?: string;
  branding: {
    logo?: string;
    primaryColor?: string;
    backgroundColor?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateStatusPageDto {
  name: string;
  slug: string;
  description: string;
  isPublic: boolean;
  monitors: string[];
  customDomain?: string;
  branding?: StatusPage['branding'];
}

export interface UpdateStatusPageDto extends Partial<CreateStatusPageDto> {}
