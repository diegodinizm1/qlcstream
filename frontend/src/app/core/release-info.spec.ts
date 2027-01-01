import { describeRelease } from './release-info';

describe('describeRelease', () => {
  it('explains resolution, origin, video format and sound', () => {
    const info = describeRelease('Example.Movie.2020.1080p.WEB-DL.DDP5.1.H.264-GROUP', 300);
    expect(info.quality).toBe('Full HD (1080p)');
    expect(info.origin).toBe('Versão digital');
    expect(info.compatibility).toEqual({ label: 'Compatível com a maioria das TVs', tone: 'good' });
    expect(info.sound).toBe('Som surround 5.1');
    expect(info.speed).toBe('Muitas fontes');
  });

  it('warns about HEVC and Dolby Vision', () => {
    expect(describeRelease('Example 2020 1080p WEBRip 10Bit x265-G', 20).compatibility).toEqual({ label: 'Exige TV com suporte a HEVC', tone: 'warn' });
    const dv = describeRelease('Example.2020.2160p.WEB-DL.DV.HDR10+.H265-G', 20);
    expect(dv.quality).toBe('4K (2160p)');
    expect(dv.compatibility?.label).toBe('Exige TV 4K com HEVC e Dolby Vision');
  });

  it('lists only languages named after the year', () => {
    expect(describeRelease('The.Italian.Job.2003.1080p.BluRay.x264-G', 1).language).toEqual({ label: 'Idioma não informado', tone: 'unknown' });
    expect(describeRelease('Example.2020.1080p.MULTI.ITA-ENG.x264-G', 1).language?.label).toBe('Idiomas citados: italiano, inglês');
    expect(describeRelease('Example.2020.1080p.MULTi.x264-G', 1).language?.label).toBe('Vários idiomas, não informados');
  });

  it('highlights Portuguese and separates audio from subtitles', () => {
    const named = (words: string) => describeRelease(`Example.2020.1080p.${words}.x264`, 1);
    expect(named('DUBLADO')).toMatchObject({ portuguese: 'Áudio em português', language: null });
    expect(named('LEGENDADO')).toMatchObject({ portuguese: 'Legenda em português', subtitles: null, language: { label: 'Idioma não informado' } });
    expect(named('PT-BR.SUBS')).toMatchObject({ portuguese: 'Legenda em português', language: { label: 'Idioma não informado' } });
    expect(named('DUBLADO.LEGENDADO').portuguese).toBe('Áudio e legenda em português');
    expect(named('PT-BR')).toMatchObject({ portuguese: 'Cita português, áudio ou legenda', language: { label: 'Idiomas citados: português (Brasil)' } });
    expect(named('POR').language?.label).toBe('Idiomas citados: português (variante não informada)');
    expect(named('ITA').portuguese).toBeNull();
    expect(named('Subs').portuguese).toBeNull();
  });

  it('does not take subtitles or the release group for an audio language', () => {
    const info = describeRelease('Example 2020 1080p WEB-DL x265 Subs GROUP&nbsp;', 1);
    expect(info.language?.tone).toBe('unknown');
    expect(info.subtitles).toBe('Tem legendas, idioma não informado');
    expect(info.technicalName).toBe('Example 2020 1080p WEB-DL x265 Subs GROUP');
    expect(describeRelease('Example.2020.1080p.x264-ITA', 1).language?.tone).toBe('unknown');
  });

  it('handles series, cinema recordings and names without details', () => {
    expect(describeRelease('Show.S01E02.720p.HDTV.FRENCH.x264-G', 0).language?.label).toBe('Idiomas citados: francês');
    expect(describeRelease('Show.S01E02.720p.HDTV.x264-G', 0).speed).toBe('Sem fontes agora');
    expect(describeRelease('Example.2020.HDCAM.x264-G', 5)).toMatchObject({ quality: 'Qualidade não informada', origin: 'Gravado no cinema, imagem ruim', poorOrigin: true });
    expect(describeRelease('Example', null)).toMatchObject({ origin: null, compatibility: null, sound: null, subtitles: null, speed: 'Fontes não informadas' });
  });
});
