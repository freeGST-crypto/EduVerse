
import type { ChessPuzzle } from './types';

export const allPuzzles: ChessPuzzle[] = [
    // Prelims - Easy
    {
        id: 'prelim-1',
        difficulty: 'easy',
        boardState: [
            ['', '', '', '', 'k', '', '', ''],
            ['', '', '', '', '', '', 'p', ''],
            ['', '', '', '', '', 'p', '', ''],
            ['', '', '', '', 'p', '', '', ''],
            ['', '', '', 'P', '', '', '', ''],
            ['', '', 'Q', '', '', '', '', ''],
            ['', '', '', '', '', '', '', ''],
            ['', '', '', '', 'K', '', '', ''],
        ],
        question: "White to move. Find mate in 1.",
        options: ["Qg7#", "Qf6#", "Qc8#", "Qc7#"],
        correctAnswer: "Qg7#",
    },
    // Quarter-Finals - Medium
    {
        id: 'qf-1',
        difficulty: 'medium',
        boardState: [
            ['', '', '', '', '', '', 'k', ''],
            ['', '', '', '', '', 'p', 'p', 'p'],
            ['', '', '', '', '', '', '', ''],
            ['', '', 'R', '', '', '', '', ''],
            ['', '', '', '', '', '', '', ''],
            ['', '', '', '', '', '', 'K', ''],
            ['', '', '', '', '', '', '', ''],
            ['', '', '', '', '', '', '', ''],
        ],
        question: "White to move. Find mate in 1.",
        options: ["Ra3#", "Rc8#", "Rg3#", "Rc7#"],
        correctAnswer: "Rc7#",
    },
    // Semi-Finals - Hard
    {
        id: 'semi-1',
        difficulty: 'hard',
        boardState: [
            ['k', '', '', '', '', '', '', ''],
            ['p', 'p', '', '', '', '', '', ''],
            ['', '', 'b', '', '', '', '', ''],
            ['', '', '', 'p', '', '', '', ''],
            ['', '', 'P', '', '', '', '', ''],
            ['', 'N', '', '', 'K', '', '', ''],
            ['P', 'P', '', '', '', '', '', ''],
            ['', '', '', '', '', '', '', ''],
        ],
        question: "White to move. Find mate in 1.",
        options: ["Na3#", "Nc3#", "Nd2#", "Nd4#"],
        correctAnswer: "Nc3#",
    },
    // Final - Expert
    {
        id: 'final-1',
        difficulty: 'expert',
        boardState: [
            ['r', 'n', 'b', 'q', '', 'b', 'n', 'r'],
            ['p', 'p', '', 'p', '', 'k', 'p', 'p'],
            ['', '', 'p', '', '', '', '', ''],
            ['', '', '', '', 'p', '', '', ''],
            ['', '', '', '', 'P', '', '', ''],
            ['', '', '', '', '', '', '', ''],
            ['P', 'P', 'P', 'P', '', 'P', 'P', 'P'],
            ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
        ],
        question: "White to move. Find mate in 1.",
        options: ["Qe7#", "Nf6#", "Rxa8#", "Bh6#"],
        correctAnswer: "Qe7#",
    },
];

export const tournamentRounds = [
    {
        name: "Prelims",
        description: "Warm up with these simple checkmates.",
        puzzles: ['prelim-1'],
    },
    {
        name: "Quarter-Finals",
        description: "The challenge increases. Find the winning moves.",
        puzzles: ['qf-1'],
    },
    {
        name: "Semi-Finals",
        description: "Only the sharpest minds will solve these.",
        puzzles: ['semi-1'],
    },
    {
        name: "The Final",
        description: "One puzzle to decide the champion!",
        puzzles: ['final-1'],
    }
];
