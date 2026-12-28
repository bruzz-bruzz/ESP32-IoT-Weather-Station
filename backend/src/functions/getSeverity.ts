export default function getSeverity(normalInterval:number,interval:number) : 'Low' | 'Medium' | 'High' {
    const sevMap: Record<string,number[]> = {
        'Low':[-Infinity, normalInterval * 1.1],
        'Medium':[normalInterval * 1.1, normalInterval * 1.25],
        'High':[normalInterval * 1.25, Infinity]
    }
    for(const key of Object.keys(sevMap)){
        if(interval >= sevMap[key][0] && interval <= sevMap[key][1]){
            return key as 'Low' | 'Medium' | 'High' 
        }
    }
    return "High"
}