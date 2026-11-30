import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { PrismaService } from '../prisma/prisma.service.js';
import { ContentManagerService } from './content-manager.service.js';

describe('ContentManagerService', () => {
  let storagePath: string;
  let service: ContentManagerService;
  let create: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    storagePath = await mkdtemp(join(tmpdir(), 'mini-rag-'));
    process.env.STORAGE_PATH = storagePath;
    create = vi.fn();
    const prisma = { contents: { create } } as unknown as PrismaService;
    service = new ContentManagerService(prisma);
    await service.onModuleInit();
  });

  afterEach(async () => {
    delete process.env.STORAGE_PATH;
    await rm(storagePath, { recursive: true, force: true });
  });

  it('stores the file and creates the content record', async () => {
    create.mockResolvedValue({ id: '1', docTitle: 'My doc' });

    const result = await service.uploadDoc(
      { title: 'My doc' },
      { originalname: 'notes.TXT', buffer: Buffer.from('hello') } as Express.Multer.File,
    );

    const [filename] = await readdir(storagePath);
    expect(filename).toMatch(/\.txt$/);
    expect(create).toHaveBeenCalledWith({
      data: {
        docTitle: 'My doc',
        docPath: join(storagePath, filename),
      },
    });
    expect(result).toEqual({ id: '1', docTitle: 'My doc' });
  });

  it('removes the stored file when the record cannot be saved', async () => {
    create.mockRejectedValue(new Error('db is down'));

    await expect(
      service.uploadDoc(
        { title: 'My doc' },
        { originalname: 'notes.txt', buffer: Buffer.from('hello') } as Express.Multer.File,
      ),
    ).rejects.toThrow('db is down');

    await expect(readdir(storagePath)).resolves.toHaveLength(0);
  });
});
