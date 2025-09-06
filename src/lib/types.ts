export interface LearningObjective {
  id: string;
  name: string;
  description: string;
  maxScore: number;
}

export interface Student {
  id: string;
  name:string;
  branch?: string; // Şube bilgisi eklendi
  scores: {
    // Stores the score obtained for each objective
    [objectiveId: string]: number;
  };
}

export interface AppData {
  learningObjectives: LearningObjective[];
  students: Student[];
}

// Evaluation arayüzü kaldırıldı.
