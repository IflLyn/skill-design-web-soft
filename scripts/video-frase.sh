#!/bin/sh
# Fundo de clipes para a frase de impacto: junta trechos de vídeos do cliente em um arquivo só, em laço.
# Cada trecho leva 0,5 s para aparecer, fica 1 s, leva 0,5 s para sumir e deixa 0,5 s de pausa (2,5 s por trecho).
# O esmaecimento vai gravado no vídeo, até o preto; na página o preto some com mix-blend-mode: screen
# (o HTML, o CSS e o JS estão em references/site-completo.md, seção 4.7).
# Uso: FFMPEG=/caminho/ffmpeg sh video-frase.sh <pasta-dos-clipes> <pasta-do-projeto> <arquivo,início[,topo]> [mais trechos]
#   arquivo  nome dentro da pasta dos clipes, sem espaço nem vírgula
#   início   segundo em que o trecho começa
#   topo     só para vídeo em pé: a quantos pixels do topo começa a faixa usada na versão paisagem (sem ele, corte central)
# Exemplo: sh video-frase.sh clipes . visita.mp4,10,810 equipe.mp4,6.5 entrega.mp4,25.6,540
set -e
[ $# -ge 3 ] || { echo "uso: sh video-frase.sh <pasta-dos-clipes> <pasta-do-projeto> <arquivo,início[,topo]> ..." >&2; exit 1; }
FF=${FFMPEG:-ffmpeg}
OUT=$(cd "$2" && pwd)/site/video
mkdir -p "$OUT"
cd "$1"
shift 2

# $1 nome do arquivo de saída, $2 paisagem ou retrato, $3 largura, $4 altura; o resto são os trechos
gerar() {
  nome=$1; modo=$2; l=$3; a=$4; shift 4
  entradas=""; filtro=""; juntar=""; n=0
  for c in "$@"; do
    case "$c" in *,*) ;; *) echo "trecho sem o segundo de início: $c" >&2; exit 1 ;; esac
    arquivo=${c%%,*}; resto=${c#*,}; inicio=${resto%%,*}; topo=""
    [ "$resto" != "$inicio" ] && topo=${resto#*,}
    entradas="$entradas -ss $inicio -t 2 -i $arquivo"
    corte=""
    [ "$modo" = paisagem ] && [ -n "$topo" ] && corte="crop=iw:iw*9/16:0:$topo,"
    filtro="$filtro[$n:v]${corte}scale=$l:$a:force_original_aspect_ratio=increase,crop=$l:$a,fps=24,setsar=1,fade=in:st=0:d=0.5,fade=out:st=1.5:d=0.5,tpad=stop_duration=0.5[v$n];"
    juntar="$juntar[v$n]"; n=$((n + 1))
  done
  "$FF" -v error -y $entradas -filter_complex "$filtro${juntar}concat=n=$n:v=1:a=0,format=yuv420p[v]" \
    -map "[v]" -an -c:v libx264 -preset slow -crf 31 -profile:v high -movflags +faststart "$OUT/$nome.mp4"
}

gerar frase-paisagem paisagem 1280 720 "$@"
gerar frase-retrato retrato 720 1280 "$@"
ls -l "$OUT"
