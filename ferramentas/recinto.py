'''Hora e campo de um jogo da 2.ª fase, tirados do programa de jogos da FPF. r = [campo, relvado, "105 x 68 m"] de quem joga em casa, ou None.'''
def extra(hora,r):
    d={}
    if hora: d['hora']=hora
    if r: d['campo']=r[0];d['piso']=f'relvado {r[1]}, '+r[2].replace(' m x ',' x ').replace(' x ',' por ')
    return d
