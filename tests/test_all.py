import os
import py_compile
from pathlib import Path

import joblib
import numpy as np
import pytest
import requests
from dotenv import load_dotenv
from getData import getData
from getVer import getVer

load_dotenv()
PAR = Path(__file__).resolve().parent.parent
def test_get_data():
    assert getData('light_intensity')
def test_valid_ver():
    assert getVer() >= 1
def test_models_exist():
    models = os.listdir(f"{PAR}/AI/models")
    assert 'humidity.pkl' in models and 'light_intensity.pkl' in models and 'pressure.pkl' in models and 'temperature.pkl' in models
@pytest.mark.parametrize("model",['humidity','light_intensity','pressure','temperature'])
def test_models_load(model):
    assert joblib.load(f"{PAR}/AI/models/{model}.pkl")
@pytest.mark.parametrize("model",['humidity','light_intensity','pressure','temperature'])
def test_models_predict(model):
    m = joblib.load(f"{PAR}/AI/models/{model}.pkl")
    x = np.zeros((1,getattr(m, "n_features_in_", 0) or len(m.feature_names_)))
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
    assert py_compile.compile(file) is not None
@pytest.mark.parametrize("url",[["GET",'/getMLDetails'],["GET",'/getData'],["GET",'/archives'],["POST",'/predict'],['POST','/checkHeartbeat']])
def test_backend_endpoints(url):
    if url[0] == 'GET':
        assert requests.get(f'{os.getenv("BACKEND")}{url[1]}').ok
    elif url[0] == 'POST':
        assert requests.post(f'{os.getenv("BACKEND")}{url[1]}',headers={
            'Content-Type':"application/json",
            'Authorization':f"Bearer {os.getenv("HEARTBEAT_TOKEN")}",
        }).ok
@pytest.mark.parametrize("url",[["POST",'/predict']])
def test_ai_endpoints(url):
    if url[0] == 'GET':
        res = requests.get(f'{os.getenv("AI")}{url[1]}')
        assert res.ok
    elif url[0] == 'POST':
        res = requests.post(f'{os.getenv("AI")}{url[1]}',
            json={
                'features':[0.0] * 7,
                'type':'pressure'
        },
        headers={
            'Content-Type':"application/json",
            'Authorization':f"Bearer {os.getenv("TOKEN")}",
        })
        assert res.ok
def test_predict_with_malformed():
    res = requests.post(f'{os.getenv("AI")}{'/predict'}',
        json={
            'features':[0,0],
            'type':'pressure'
        },
        headers={
            'Content-Type':"application/json",
            'Authorization':f"Bearer {os.getenv("TOKEN")}",
        })
    assert not res.ok