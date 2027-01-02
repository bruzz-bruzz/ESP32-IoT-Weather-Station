import express, { Request, Response } from "express";
import { rateLimit } from "express-rate-limit";
import { createClient } from "@supabase/supabase-js";
import getSeverity from "./functions/getSeverity";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import axios from "axios";
dotenv.config();
type responseType = {
  data: any;
  ok: boolean;
};
const app = express();
const supabase = createClient(
  process.env.supabaseURL as string,
  process.env.supabaseKey as string,
);
const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: "Too many requests, please try again later.",
});
app.set("trust proxy", 1);
app.use(express.json());
app.use(rateLimiter);
app.use(
  cors({
    origin: process.env.ORIGIN,
    credentials: false,
  }),
);
app.use(helmet());
app.get("/getMLDetails", async (req: Request, res: Response<responseType>) => {
  const { data, error } = await supabase
    .from("plantmodeldata")
    .select("*")
    .eq("id", 1);
  if (error === null) {
    return res.json({ data: data[0].data, ok: true });
  } else {
    return res.json({ data: [], ok: false });
  }
});
app.get("/getData", async (req: Request, res: Response<responseType>) => {
  const { data, error } = await supabase
    .from("sensor")
    .select("*")
    .order("id", { ascending: true });
  if (error === null) {
    return res.json({ data: data, ok: true });
  } else {
    return res.json({ data: [], ok: false });
  }
});
app.get("/archives", async (req: Request, res: Response<responseType>) => {
  const pages = 1000;
  let from = 0;
  let fullData = [];
  while (true) {
    const { data, error } = await supabase
      .from("sensorarchive")
      .select("*")
      .order("id", { ascending: true })
      .range(from, from + pages - 1);
    if (error) {
      return res.json({ data: [], ok: false });
    }
    if (!data || data.length === 0) {
      break;
    }
    fullData.push(...data);
    if (data.length < pages) {
      break;
    }
    from += pages;
  }
  return res.json({ data: fullData, ok: true });
});
app.get("/getHeartbeat", async (req: Request, res: Response<responseType>) => {
  const { data, error } = await supabase
    .from("plantmodeldata")
    .select("*")
    .eq("id", 2);
  if (error !== null) {
    return res.status(500).json({ data: [], ok: false });
  }
  return res.status(200).json({ data: data[0].data, ok: true });
});
app.get("/getIntervals", async (req: Request, res: Response<responseType>) => {
  let dateOrder: string[] = [];
  let sevMap: Record<string, number[]> = {
    Low: [],
    Medium: [],
    High: [],
  };
  const normalInterval = process.env.INTERVAL
    ? Number(process.env.INTERVAL)
    : 30 * 60;
  const { data, error } = await supabase
    .from("sensor")
    .select("*")
    .order("created_at", { ascending: true });
  if (error !== null) {
    return res.status(500).json({ data: [], ok: false });
  }
  for (let i = 0; i < data.length - 1; i++) {
    let int = Math.round(
      (Number(new Date(data[i + 1].created_at)) -
        Number(new Date(data[i].created_at))) /
        1000,
    );
    let low = 0;
    let med = 0;
    let high = 0;
    let sev = getSeverity(normalInterval, int);
    if (sev === "Low") {
      low = int;
    } else if (sev == "Medium") {
      med = int;
    } else if (sev === "High") {
      high = int;
    }
    sevMap["Low"].push(low);
    sevMap["Medium"].push(med);
    sevMap["High"].push(high);
    dateOrder.push(data[i + 1].created_at);
  }
  return res
    .status(200)
    .json({ data: { dates: dateOrder, severity: sevMap }, ok: true });
});
app.post(
  "/checkHeartbeat",
  async (req: Request, res: Response<responseType>) => {
    const authHeader = req.get("Authorization");
    if (!authHeader) {
      return res.status(401).json({ data: [], ok: false });
    }
    const token = authHeader?.split(" ")[1];
    if (token != process.env.HEARTBEAT) {
      return res.status(401).json({ data: [], ok: false });
    }
    const { data, error } = await supabase
      .from("sensor")
      .select("*")
      .order("created_at", { ascending: true });
    if (error !== null) {
      return res.status(500).json({ data: [], ok: false });
    }
    if (data.length < 2) {
      return res.json({ data: [], ok: false });
    }
    let timeIntervals: number[] = [];
    let min = Infinity;
    let max = -Infinity;
    let avg = 0;
    for (let i = 0; i < data.length - 1; i++) {
      let int = Math.round(
        (Number(new Date(data[i + 1].created_at)) -
          Number(new Date(data[i].created_at))) /
          1000,
      );
      timeIntervals.push(int);
      min = Math.min(min, int);
      max = Math.max(max, int);
      avg += int;
    }
    avg /= data.length - 1;
    let sorted = timeIntervals;
    sorted.sort((a, b) => Number(a) - Number(b));
    let median = 0;
    let sqDiff = 0;
    for (var x of timeIntervals) {
      sqDiff += (Number(x) - avg) ** 2;
    }
    sqDiff /= timeIntervals.length;
    let std = Math.sqrt(sqDiff);
    if (sorted.length % 2 == 0) {
      median =
        (Number(sorted[Math.floor(sorted.length / 2)]) +
          Number(sorted[Math.floor(sorted.length / 2) - 1])) /
        2;
    } else {
      median = Number(sorted[Math.floor(sorted.length / 2)]);
    }
    try {
      const { error } = await supabase
        .from("plantmodeldata")
        .update({
          data: {
            avg: avg,
            max: max,
            min: min,
            std: std,
            count: data.length - 1,
            median: median,
          },
        })
        .eq("id", 2);
      if (error) {
        return res.status(500).json({ data: [], ok: false });
      }
      return res.json({ data: [], ok: true });
    } catch (e) {
      return res.json({ data: [], ok: false });
    }
  },
);
app.post("/predict", async (req: Request, res: Response<responseType>) => {
  try {
    const predict = await axios.post(`${process.env.AI_URL}predict`, {
      type: req.body.type,
      features: req.body.features,
    });
    return res.json({ data: predict.data.prediction, ok: true });
  } catch (error) {
    return res.json({ data: null, ok: false });
  }
});
app.listen(3000, () => {
  console.log("Listening on port 3000.");
});
