export interface LearningObjective {
  id: string;
  name: string;
  description: string;
  questionCount: number;
}

export interface Student {
  id: string;
  name:string;
  scores: {
    // Stores the number of correct answers for each objective
    [objectiveId: string]: number;
  };
}

export interface AppData {
  learningObjectives: LearningObjective[];
  students: Student[];
}
