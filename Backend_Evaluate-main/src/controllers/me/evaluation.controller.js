import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const myEvaluation = async (req, res) => {
    try {
        const userId = req.user.id; // from auth middleware

        // Fetch assignments where the logged-in user is the Evaluatee
        const assignments = await prisma.assignment.findMany({
            where: {
                evaluateeId: userId
            },
            include: {
                evaluator: {
                    select: { id: true, name: true, email: true }
                },
                evaluation: {
                    include: {
                        topics: {
                            include: {
                                indicators: true
                            },
                            orderBy: {
                                // if we had orderIndex we would order by it, but schema doesn't have it standard
                                name: 'asc'
                            }
                        }
                    }
                }
            }
        });

        res.json(assignments);
    } catch (error) {
        console.error('Error fetching my evaluations:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

export const myEvaluationDetail = async (req, res) => {
    try {
        const userId = req.user.id;
        const assignmentId = req.params.id;

        const assignment = await prisma.assignment.findUnique({
            where: {
                id: assignmentId,
                evaluateeId: userId
            },
            include: {
                evaluator: {
                    select: { id: true, name: true, email: true }
                },
                evaluation: {
                    include: {
                        topics: {
                            include: {
                                indicators: true
                            },
                            orderBy: { name: 'asc' }
                        }
                    }
                },
                results: true
            }
        });

        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found or unauthorized' });
        }

        res.json(assignment);
    } catch (error) {
        console.error('Error fetching my evaluation detail:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};