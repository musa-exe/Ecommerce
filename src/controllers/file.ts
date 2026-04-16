// import { Request, Response } from "express";
// import path from 'path';
// import { prismaClient } from "../prisma";
// import { readFile } from "xlsx";



// export const uploadFile = async (req: Request, res: Response) => {
//   if (!req.file) {
//     return res.status(400).json({ message: 'No file uploaded' });
//   }

//   try {
//     const fileUrl = `/uploads/${req.file.filename}`;
//     const diskPath = path.relative(path.join(__dirname, '../../'), req.file.path).replace(/\\/g, '/');


    
//     const image = await prismaClient.image.create({
//       data: {
//         userId: req.user?.id,
//         filename: req.file.filename,
//         originalName: req.file.originalname,
//         path: diskPath,
//         url: fileUrl,
//         mimeType: req.file.mimetype,
//         size: req.file.size,
//       },
//     });

//     res.status(201).json({
//       message: 'File uploaded successfully',
//       file: image,
//       url: fileUrl,
//     });
//   } catch (error: unknown) {
//     console.error('Upload error:', error);
//     const message = error instanceof Error ? error.message : 'Unknown error';
//     res.status(500).json({ message: 'Failed to save uploaded file', error: message });
//   }
// };



import { Request, Response } from "express";
import path from 'path';
import { prismaClient } from "../prisma";
import { readFile } from "xlsx";
import * as XLSX  from "xlsx"



export const uploadFile = async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  try {
    const fileUrl = `/uploads/${req.file.filename}`;
    const diskPath = path.relative(path.join(__dirname, '../../'), req.file.path).replace(/\\/g, '/');


    const workbook = XLSX.readFile(diskPath)

    const sheetName = workbook.SheetNames[0]

    const sheet = workbook.Sheets[sheetName!]

    const data = XLSX.utils.sheet_to_json(sheet!)


    
    
    const image = await prismaClient.image.create({
      data: {
        userId: req.user?.id,
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: diskPath,
        url: fileUrl,
        mimeType: req.file.mimetype,
        size: req.file.size,
      },
    });
    
    const users = data.map((u:any) => ({
      name: u.name,
      email:u.email,
      password:u.password,
      
  }))
   
    await prismaClient.user.createMany({
      data:users
    })

    


    res.status(201).json({
      message: 'File uploaded successfully',
      file: image,
      url: fileUrl,
      data: data
    });
  } catch (error: unknown) {
    console.error('Upload error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(500).json({ message: 'Failed to save uploaded file', error: message });
  }
};