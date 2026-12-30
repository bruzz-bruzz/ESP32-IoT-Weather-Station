def build():
    import joblib
    import numpy as np
    from getData import getData
    from sklearn.ensemble import RandomForestRegressor
    from sklearn.model_selection import train_test_split, KFold, cross_val_score
    metricsDict = {}
    # get metrics
    for col in ['temperature','pressure','humidity','light_intensity']:
        x,y,length = getData(col)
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
                    n_estimators=500,
                    max_depth=12,
                    min_samples_split=2,
                    min_samples_leaf=1,
                    )
        kf = KFold(n_splits=5,shuffle=True,random_state=42)
        model.fit(xTrain,yTrain)
        print(f'{col} DONE. METRICS OBTAINED ON {len(xTrain)} ROWS OF DATA.')
        scoreArr = ['neg_root_mean_squared_error','r2','neg_mean_absolute_error',"neg_mean_absolute_percentage_error"]
        if col == 'light_intensity':
            scoreArr.remove("neg_mean_absolute_percentage_error")
        metricsDict[col] = {}
        for score in scoreArr:
            scores = cross_val_score(model,xTrain,yTest,cv=kf,scoring=score)
            print(f'{col} MODEL {score}: {scores.mean():.2f} (+/- {scores.std():.2f})')
            metricsDict[col][score] = f'{scores.mean():.2f} (+/- {scores.std():.2f})'
        metricsDict['length'] = length
        model.fit(x,y)
        joblib.dump(model,f'models/{col}.pkl')
        print(f'{col} DONE. TRAINED ON {len(x)} ROWS OF DATA.')
    return metricsDict