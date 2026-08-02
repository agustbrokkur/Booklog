import { type Request, type Response, Router } from "express";
import { handleError } from "../utils/errorUtils.ts";
import { readLibraryData } from "../utils/fileUtils.ts";
import { sectionRouter } from "./sections.ts";
import { entryRouter } from "./entries.ts";
import { seriesRouter } from "./series.ts";
import { backupRouter } from "./backups.ts";
import { textLogRouter } from "./textLog.ts";

const libraryRouter = Router();

libraryRouter.use("/sections", sectionRouter);
libraryRouter.use("/entries", entryRouter);
libraryRouter.use("/series", seriesRouter);
libraryRouter.use("/backups", backupRouter);
libraryRouter.use("/", textLogRouter);

// Global
libraryRouter.get("/", (_: Request, res: Response) => {
    try {
        const data = readLibraryData();

        res.status(200).json(data);
    } catch (error: unknown) {
        handleError(res, error, "Error fetching library");
    }
});

export { libraryRouter };
