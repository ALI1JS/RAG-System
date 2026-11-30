import * as v from 'valibot';
import { validateDocTitle } from '../upload.validators.js';

export type DocData = {
  title: string;
};

export const uploadDocSchema = v.pipe(
  v.object({
    title: v.unknown(),
  }),
  v.transform((input) => ({
    title: validateDocTitle(input.title),
  })),
);