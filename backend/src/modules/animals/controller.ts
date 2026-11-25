import type { NextFunction, Request, Response } from 'express';
import { sendData, sendEmpty, sendList } from '../../lib/response';
import { validationError } from '../../lib/errors';
import { paramId } from '../../lib/params';
import * as animalsService from './service';
import * as mediaService from '../media/service';
import type {
  AdminAnimalsQuery,
  CreateAnimalInput,
  MarkAdoptedInput,
  PublicAnimalsQuery,
  UpdateAnimalInput,
} from './schemas';

export async function listPublic(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await animalsService.listPublicAnimals(req.query as unknown as PublicAnimalsQuery);
    return sendList(res, result.data, result.meta);
  } catch (error) {
    return next(error);
  }
}

export async function getPublic(req: Request, res: Response, next: NextFunction) {
  try {
    const animal = await animalsService.getPublicAnimalById(paramId(req));
    return sendData(res, animal);
  } catch (error) {
    return next(error);
  }
}

export async function listAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await animalsService.listAdminAnimals(req.query as unknown as AdminAnimalsQuery);
    return sendList(res, result.data, result.meta);
  } catch (error) {
    return next(error);
  }
}

export async function getAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const animal = await animalsService.getAdminAnimalById(paramId(req));
    return sendData(res, animal);
  } catch (error) {
    return next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const animal = await animalsService.createAnimal(req.body as CreateAnimalInput);
    return sendData(res, animal, 201);
  } catch (error) {
    return next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const animal = await animalsService.updateAnimal(paramId(req), req.body as UpdateAnimalInput);
    return sendData(res, animal);
  } catch (error) {
    return next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await animalsService.softDeleteAnimal(paramId(req));
    return sendEmpty(res);
  } catch (error) {
    return next(error);
  }
}

export async function uploadPhoto(req: Request, res: Response, next: NextFunction) {
  let uploaded: { photoUrl: string; photoPublicId: string } | undefined;
  try {
    if (!req.file) {
      throw validationError('Arquivo photo é obrigatório.');
    }

    uploaded = await mediaService.uploadAnimalPhoto(req.file);
    const { animal, previousPublicId } = await animalsService.updateAnimalPhoto(
      paramId(req),
      uploaded,
    );

    if (previousPublicId) {
      await mediaService.deleteLocalAsset(previousPublicId);
    }

    return sendData(res, { photoUrl: animal.photoUrl, animal });
  } catch (error) {
    if (uploaded) {
      await mediaService.deleteLocalAsset(uploaded.photoPublicId);
    }
    return next(error);
  }
}

export async function markAdopted(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await animalsService.markAnimalAdoptedManually(
      paramId(req),
      req.body as MarkAdoptedInput,
    );
    return sendData(res, result, 201);
  } catch (error) {
    return next(error);
  }
}
