@echo off
REM ===========================================================
REM  Prandiano - ver o site no navegador
REM  -----------------------------------------------------------
REM  Abrir os arquivos .html direto da pasta (file://) faz o
REM  YouTube recusar os videos com "Erro 153": sem endereco de
REM  origem ele nao deixa o player rodar. Este atalho levanta um
REM  servidor local, e o site passa a ser servido por http://,
REM  exatamente como ficara publicado.
REM
REM  Clique duas vezes neste arquivo. Para desligar, feche esta
REM  janela preta (ou tecle Ctrl+C nela).
REM ===========================================================
cd /d "%~dp0"
set PORTA=8000
start "" http://localhost:%PORTA%/index.html
python -m http.server %PORTA% 2>nul
if errorlevel 1 py -m http.server %PORTA%
pause
