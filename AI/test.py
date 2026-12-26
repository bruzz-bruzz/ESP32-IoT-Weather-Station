import json
from datetime import datetime
from zoneinfo import ZoneInfo

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import (
    mean_absolute_error,
    mean_absolute_percentage_error,
    r2_score,
    root_mean_squared_error,
)
from sklearn.model_selection import train_test_split

data = ''
with open("data.json",'r') as f:
    data = json.loads(f.read())
def getData(col):
    dataframe = {
        'minute':[],
        'minutes_since_midnight':[],
        'hour':[],
        'target':[]
    }
    for row in data:
        dt = row['created_at']
        dt = datetime.fromisoformat(dt.replace("Z",'+00:00'))
        dt = dt.astimezone(ZoneInfo('Asia/Kuala_Lumpur'))
        dataframe['minutes_since_midnight'].append(dt.hour * 60 + dt.minute)
        dataframe['minute'].append(dt.minute)
        dataframe['hour'].append(dt.hour)
        dataframe['target'].append(row[col])
    if col == 'light_intensity':
        dataframe['target'] = np.log1p(dataframe['target'])
    dataframe = pd.DataFrame(dataframe)
    x,y = dataframe, dataframe['target']
    x = x.drop(columns=['target'])
    return x,y
for col in ['humidity','temperature','pressure','light_intensity']:
    model = ''
    if col == 'humidity':
        model = RandomForestRegressor(
            n_jobs=-1,
            random_state=42,
            n_estimators=2000,
            max_depth=8,
            min_samples_split=10,
            min_samples_leaf=25,
        )
    if col == 'temperature':
        model = RandomForestRegressor(
            n_jobs=-1,
            random_state=42,
            n_estimators=4000,
            max_depth=12,
            min_samples_split=10,
            min_samples_leaf=20,
        )
    if col == 'pressure':
        model = RandomForestRegressor(
            n_jobs=-1,
            random_state=42,
            n_estimators=1500,
            max_depth=10,
            min_samples_split=5,
            min_samples_leaf=5,
        )
    if col == 'light_intensity':
        model = RandomForestRegressor(
            n_jobs=-1,
            random_state=42,
            n_estimators=5000,
            max_depth=12,
            min_samples_split=20,
            min_samples_leaf=40,
        )
    x,y = getData(col)
    x_train,x_test,y_train,y_test = train_test_split(x,y,test_size=0.2,random_state=42,shuffle=False)
    model.fit(x_train,y_train)
    pred = model.predict(x_test)
    if col == 'light_intensity':
        y_test = np.expm1(y_test)
        pred = np.expm1(pred)
    MSE = root_mean_squared_error(y_test,pred)
    R2 = r2_score(y_test,pred)
    MAE = mean_absolute_error(y_test,pred)
    MAPE = mean_absolute_percentage_error(y_test,pred)
    print(f'{col} MODEL MSE: {MSE}')
    print(f'{col} MODEL R2: {R2}')
    print(f'{col} MODEL MAE: {MAE}')
    print(f'{col} MODEL MAPE: {MAPE}')