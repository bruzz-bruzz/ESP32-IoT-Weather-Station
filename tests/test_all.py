import pytest
import joblib
import os
import numpy as np
from pathlib import Path
import py_compile
PAR = Path.cwd().parent
print(PAR)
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
                arr.append(root + '//' + file)
    return arr
@pytest.mark.parametrize("file",getAllPy())
def test_compile(file):
    assert py_compile.compile(file)
