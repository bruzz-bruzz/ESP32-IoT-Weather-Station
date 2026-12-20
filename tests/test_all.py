import os
import py_compile
from pathlib import Path

import joblib
import numpy as np
import pytest
import requests
from dotenv import load_dotenv

load_dotenv()
PAR = Path(__file__).resolve().parent.parent
def test_models_exist():
    models = os.listdir(f"{PAR}/AI/models")
    assert 'humidity.pkl' in models and 'light_intensity.pkl' in models and 'pressure.pkl' in models and 'temperature.pkl' in models
@pytest.mark.parametrize("model",['humidity','light_intensity','pressure','temperature'])
def test_models_load(model):
    assert joblib.load(f"{PAR}/AI/models/{model}.pkl")
@pytest.mark.parametrize("model",['humidity','light_intensity','pressure','temperature'])
def test_models_predict(model):
    m = joblib.load(f"{PAR}/AI/models/{model}.pkl")
    x = np.zeros((1,m.n_features_in_))
    assert m.predict(x)
def getAllPy():
    arr = []
    for root,_,files in os.walk(PAR):
        for file in files:
            if file.endswith(".py"):
                arr.append(root + '/' + file)
    return arr
@pytest.mark.parametrize("file",getAllPy())
def test_compile(file):
    assert py_compile.compile(file)
@pytest.mark.parametrize("url",[["GET",'/getMLDetails'],["GET",'/getData'],["GET",'/archives'],["POST",'/predict']])
def test_backend_endpoints(url):
    if url[0] == 'GET':
        assert requests.get(f'{os.getenv("BACKEND")}{url[1]}')
    elif url[0] == 'POST':
        assert requests.post(f'{os.getenv("BACKEND")}{url[1]}')
@pytest.mark.parametrize("url",[["POST",'/predict']])
def test_ai_endpoints(url):
    if url[0] == 'GET':
        res = requests.get(f'{os.getenv("AI")}{url[1]}')
        assert res.ok
    elif url[0] == 'POST':
        res = requests.post(f'{os.getenv("AI")}{url[1]}',
            json={
                'features':[0.0,0.0,0.0],
                'type':'pressure'
        },
        headers={
            'Content-Type':"application/json",
            'Authorization':f"Bearer {os.getenv("TOKEN")}",
        })
        assert res.ok