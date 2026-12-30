import json
from datetime import datetime
from zoneinfo import ZoneInfo

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import KFold, cross_val_score, train_test_split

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
            n_estimators=500,
            max_depth=12,
            min_samples_split=2,
            min_samples_leaf=1,
        )
        
    x,y = getData(col)
    x_train,x_test,y_train,y_test = train_test_split(x,y,test_size=0.2,random_state=42,shuffle=False)
    kf = KFold(n_splits=5,shuffle=True,random_state=42)
    model.fit(x_train,y_train)
    scoreArr = ['neg_root_mean_squared_error','r2','neg_mean_absolute_error',"neg_mean_absolute_percentage_error"]
    if col == 'light_intensity':
        scoreArr.remove("neg_mean_absolute_percentage_error")
    for score in scoreArr:
        scores = cross_val_score(model,x_test,y_test,cv=kf,scoring=score)
        print(f'{col} MODEL {score}: {scores.mean():.2f} (+/- {scores.std():.2f})')
    #ignore MAPE for light_intensity 