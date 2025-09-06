export interface LearningObjective {
  id: string;
  name: string;
  description: string;
  maxScore: number;
}

export interface Student {
  id: string;
  name:string;
  scores: {
    // Stores the score obtained for each objective
    [objectiveId: string]: number;
  };
}

export interface AppData {
  learningObjectives: LearningObjective[];
  students: Student[];
}

export interface Evaluation {
  id: string;
  name: string;
  createdAt: string;
  learningObjectives: LearningObjective[];
  students: Student[];
}
