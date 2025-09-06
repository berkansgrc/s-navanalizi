export interface LearningObjective {
  id: string;
  name: string;
  description: string;
}

export interface Student {
  id: string;
  name:string;
  scores: {
    [objectiveId: string]: number;
  };
}

export interface AppData {
  learningObjectives: LearningObjective[];
  students: Student[];
}
