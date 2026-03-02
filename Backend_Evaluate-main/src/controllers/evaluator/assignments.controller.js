import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

//
// GET /evaluator/assignments
//
export const list = async (req, res, next) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      evaluationId,
      status
    } = req.query;

    const skip = (Number(page) - 1) * Number(pageSize);

    const where = {
      evaluatorId: req.user.id,
      ...(evaluationId ? { evaluationId: String(evaluationId) } : {})
    };

    const [data, total] = await Promise.all([
      prisma.assignment.findMany({
        where,
        skip,
        take: Number(pageSize),
        include: {
          evaluatee: {
            select: { id: true, name: true }
          },
          evaluation: {
            select: { id: true, name: true, status: true, startAt: true, endAt: true }
          }
        }
      }),
      prisma.assignment.count({ where })
    ]);

    res.json({
      data,
      meta: { total, page: Number(page), pageSize: Number(pageSize) }
    });
  } catch (err) {
    console.error('Error in evaluator assignments list:', err);
    next(err);
  }
};

//
// GET /evaluator/assignments/:id
//
export const detail = async (req, res, next) => {
  try {
    const assignmentId = String(req.params.id);

    const assignment = await prisma.assignment.findFirst({
      where: {
        id: assignmentId,
        evaluatorId: req.user.id
      },
      include: {
        evaluatee: {
          select: { id: true, name: true }
        },
        evaluation: {
          include: {
            topics: {
              include: {
                indicators: true
              }
            }
          }
        }
      }
    });

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.json({ assignment });
  } catch (err) {
    console.error('Error in evaluator assignment detail:', err);
    next(err);
  }
};
