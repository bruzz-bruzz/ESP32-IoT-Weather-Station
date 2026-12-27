import os
import secrets
from contextlib import asynccontextmanager

import joblib
import numpy as np
from builder import build
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from slowapi.util import get_remote_address
from getVer import getVer
from pydantic import BaseModel
from supabase import create_client

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.pressureModel = joblib.load('models/pressure.pkl')
    app.state.humidityModel = joblib.load('models/humidity.pkl')
    app.state.temperatureModel = joblib.load('models/temperature.pkl')
    app.state.lightIntensityModel = joblib.load('models/light_intensity.pkl')
    yield
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=['100/15minutes']
)
url = os.environ.get("supabaseURL")
key = os.environ.get("supabaseKey")
supabase = create_client(url, key)
app = FastAPI(lifespan=lifespan)
app.state.limiter = limiter
app.add_middleware(SlowAPIMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("ORIGIN")],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*']
)
security = HTTPBearer()
EXPECTED_API_TOKEN = os.environ.get("API_TOKEN")

class PredictionInput(BaseModel):
    features: list[float]
    type: str

def verify_api_token(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    if not EXPECTED_API_TOKEN:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Server API_TOKEN is not configured",
        )
    is_valid = secrets.compare_digest(
        credentials.credentials.encode("utf-8"),
        EXPECTED_API_TOKEN.encode("utf-8"),
    )
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing API token",
            headers={"WWW-Authenticate": "Bearer"},
        )

def updateModels():
    app.state.pressureModel = joblib.load('models/pressure.pkl')
    app.state.humidityModel = joblib.load('models/humidity.pkl')
    app.state.temperatureModel = joblib.load('models/temperature.pkl')
    app.state.lightIntensityModel = joblib.load('models/light_intensity.pkl')

@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={"error": "Too many requests, please try again later."},
    )

@app.post("/retrain",dependencies=[Depends(verify_api_token)])
def retrain():
    metrics = build()
    metrics['version'] = getVer() + 1
    updateModels()
    print("RETRAINING DONE.")
    supabase.table("plantmodeldata").update({"data": metrics}).eq("id", 1).execute()
    return {"message":"DONE"}

@app.post("/predict")
def predict(data: PredictionInput, request: Request):
    input_data = np.array(data.features).reshape(1, 3)
    print(input_data)
    if data.type == 'pressure':
        prediction = request.app.state.pressureModel.predict(input_data)
        return {"prediction": float(prediction[0])} 
    elif data.type == 'humidity':
        prediction = request.app.state.humidityModel.predict(input_data)
        return {'prediction': float(prediction[0])}
    elif data.type == 'temperature':
        prediction = request.app.state.temperatureModel.predict(input_data)
        return {'prediction': float(prediction[0])}
    elif data.type == 'light_intensity':
        prediction = np.expm1(request.app.state.lightIntensityModel.predict(input_data))
        return {'prediction': float(prediction[0])}
    else:
        raise HTTPException(status_code=400, detail="Invalid prediction type")
