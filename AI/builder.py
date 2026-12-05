def build():
    import numpy as np
    from getData import getData
    import joblib
    from sklearn.metrics import root_mean_squared_error, r2_score, mean_absolute_error, mean_absolute_percentage_error
    from sklearn.ensemble import RandomForestRegressor  
    from sklearn.model_selection import train_test_split
    for col in ['temperature','pressure','humidity','light_intensity']:
        x,y = getData(col)
        x = np.array(x)
        y = np.array(y)
        xTrain,xTest,yTrain,yTest = train_test_split(x,y,test_size=0.2,random_state=42,shuffle=False)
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
        model.fit(xTrain,yTrain)
        joblib.dump(model,f'models/{col}.pkl')
        print(f'{col} DONE. TRAINED ON {len(xTrain)} ROWS OF DATA.')
        pred = model.predict(xTest)
        MSE = root_mean_squared_error(yTest,pred)
        R2 = r2_score(yTest,pred)
        MAE = mean_absolute_error(yTest,pred)
        MAPE = mean_absolute_percentage_error(yTest,pred)
        print(f'{col} MODEL MSE: {MSE}')
        print(f'{col} MODEL R2: {R2}')
        print(f'{col} MODEL MAE: {MAE}')
        print(f'{col} MODEL MAPE: {MAPE}')
build()