// Display-only evidence classifications; never infer a physical fault from a label.
export function sampleState({mode,point,labels=[],z=null,threshold=4,model=null,normal=null,params=null}={}) {
  if (!point) return {kind:'missing',title:'Sin datos',reference:'No disponible',detection:'No evaluado',explanation:'Selecciona una fuente de datos para explorar su evidencia.'};
  const observed=Number.isFinite(point.value);
  if(mode==='simulation'){
    const changed=!!params && params.extraWatts>0 && point.sample>=params.faultSeconds;
    const delta=Number.isFinite(model)&&Number.isFinite(normal)?model-normal:null;
    return {kind:!observed?'missing':changed?'thermal':'normal',title:!observed?'Muestra oculta':changed?'Cambio térmico simulado':'Escenario de referencia',reference:changed?'Aporte añadido':'Sin cambio',detection:'Solo simulación',delta,explanation:!observed?'La medición se ha ocultado. La visualización del modelo sigue disponible, pero no es una observación.':changed?'El aporte térmico extra fue definido por el usuario. El color ilustra la temperatura calculada; no es una imagen térmica real.':'Se muestra la respuesta térmica calculada del cuerpo homogéneo. No representa un satélite concreto.'};
  }
  if(mode==='sensor'){
    const marked=labels.some(([a,b])=>point.sample>=a&&point.sample<=b),flagged=observed&&Number.isFinite(z)&&Math.abs(z)>=threshold;
    const gap=params?.scenario==='dropout'&&point.sample>=params.start&&point.sample<=params.end;
    return {kind:!observed?'missing':marked?'sensor':flagged?'detected':'normal',title:!observed?'Muestra no disponible':marked?'Error sintético definido':flagged?'Desviación detectada':'Sin error definido',reference:gap?'Pérdida de datos':marked?'Error de lectura':'Sin cambio definido',detection:!observed||!Number.isFinite(z)?'No evaluado':flagged?'Alerta':'Sin alerta',explanation:!observed?(gap?'La pérdida de medición fue definida por el ejercicio. No hay valor para diagnosticar.':'La medición está ausente u oculta.') :marked?'El ejercicio generó un error conocido de lectura. El detector puede reconocerlo o pasarlo por alto.':flagged?'La lectura supera el umbral aunque no se definió un error en esta muestra.':'En esta muestra no se definió un error de lectura adicional.'};
  }
  const marked=mode==='real'&&labels.some(([a,b])=>point.sample>=a&&point.sample<=b);
  const evaluated=observed&&Number.isFinite(z);
  const flagged=evaluated&&Math.abs(z)>=threshold;
  let title='Sin marca de anomalía',kind='normal',explanation='Esta muestra no supera el umbral del detector y no tiene una etiqueta publicada. Esto no demuestra que el equipo esté sano.';
  if(!observed){title='Muestra no disponible';kind='missing';explanation='Dato oculto o ausente; no es posible evaluar esta muestra ni inferir su causa.';}
  else if(marked){title='Anomalía etiquetada';kind='reference';explanation='La referencia publicada marca este intervalo como anómalo. El canal no identifica qué componente falló ni cómo.';}
  else if(flagged){title='Desviación detectada';kind='detected';explanation='La desviación supera el umbral del detector experimental. No es un fallo confirmado.';}
  else if(!evaluated){title='Referencia insuficiente';kind='missing';explanation='No existe una escala de referencia válida para evaluar esta muestra.';}
  else if(mode==='import'){title='Sin alerta del detector';explanation='No se dispone de etiquetas externas para confirmar la anomalía o su causa.';}
  return {kind,title,reference:mode==='real'?(marked?'Sí':'No'):'Sin etiquetas',detection:!evaluated?'No evaluado':flagged?'Alerta':'Sin alerta',explanation};
}
export function nearestSample(points,coordinate){
  if(!points.length||!Number.isFinite(coordinate)) return -1;
  let low=0,high=points.length-1;
  while(low<high){const m=(low+high)>>1;if(points[m].sample<coordinate) low=m+1;else high=m;}
  return low>0&&Math.abs(points[low-1].sample-coordinate)<=Math.abs(points[low].sample-coordinate)?low-1:low;
}
