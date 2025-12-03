import { Request, Response, NextFunction } from 'express';
import { DomainError, ResourceNotFoundError, CollectionNotFoundError } from '../../../../domain/types/errors';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err);

  if (err instanceof ResourceNotFoundError || err instanceof CollectionNotFoundError) {
    res.status(404).json({ error: err.message });
    return;
  }

  if (err instanceof DomainError) {
    res.status(400).json({ error: err.message });
    return;
  }

  res.status(500).json({ error: 'Internal Server Error' });
};
