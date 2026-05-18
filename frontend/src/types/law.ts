export interface ISubClause {
  _id?: string;
  subClauseNumber?: string;
  lawTextEnglish: string;
  lawTextUrdu: string;
  explanationEnglish?: string;
  explanationUrdu?: string;
}

export interface Law {
  _id: string;
  actName: string;
  clauseNumber?: string;
  title: string;
  subCategory: string; // SubCategory ID
  subClauses?: ISubClause[];
  createdAt: string;
  updatedAt: string;
}

export interface LawsResponse {
  success: boolean;
  count: number;
  laws: Law[];
  subCategory: {
    _id: string;
    name: string;
    description: string;
  };
}
