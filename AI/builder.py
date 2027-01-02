def build():
    import joblib
    from getData import getData
    from catboost import CatBoostRegressor
    from sklearn.ensemble import RandomForestRegressor
    from sklearn.model_selection import KFold, cross_val_score, train_test_split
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
                    max_depth=12,
                    n_estimators=500
                )
        if col == 'temperature':
                model = CatBoostRegressor(
                    random_state=42,
                    verbose=False,
                    thread_count=-1,
                    depth=12,
                        learning_rate=0.15,
                )
        if col == 'pressure':
                model = CatBoostRegressor(
                    random_state=42,
                    verbose=False,
                    thread_count=-1,
                    depth=12,
                    learning_rate=0.15,
                )
        if col == 'light_intensity':
                model = RandomForestRegressor(
                    n_jobs=-1,
                    random_state=42,
                    max_depth=12,
                    n_estimators=500
                )
        kf = KFold(n_splits=5,shuffle=True,random_state=42)
        model.fit(xTrain,yTrain)
        print(f'{col} DONE. METRICS OBTAINED ON {len(xTrain)} ROWS OF DATA.')
        scoreArr = ['neg_root_mean_squared_error','r2','neg_mean_absolute_error',"neg_mean_absolute_percentage_error"]
        if col == 'light_intensity':
            scoreArr.remove("neg_mean_absolute_percentage_error")
        metricsDict[col] = {}
        for score in scoreArr:
            scores = cross_val_score(model,xTest,yTest,cv=kf,scoring=score)
            print(f'{col} MODEL {score}: {scores.mean():.2f} (+/- {scores.std():.2f})')
            metricsDict[col][score] = f'{scores.mean():.2f} (+/- {scores.std():.2f})'
        metricsDict['length'] = length
        model.fit(x,y)
        joblib.dump(model,f'models/{col}.pkl')
        print(f'{col} DONE. TRAINED ON {len(x)} ROWS OF DATA.')
    return metricsDict
build()