import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import type { CoinProps } from'../home'
import styles from './detail.module.css'

interface ResponseData {
  data: CoinProps
}

interface ErrorData {
  error: string
}

type DataProps = ResponseData | ErrorData

export function Detail() {
  const { cripto } = useParams()
  const navigate = useNavigate()
  const [coin, setCoin] = useState<CoinProps>()
  const [loading, setLoading] = useState(true)

  useEffect( () => {
    async function getCoin(){
      try {
        fetch(`https://rest.coincap.io/v3/assets/${cripto}`,
          {headers: {
            Authorization: "Bearer 5b5458b167e1c8fff4b9ab50ff1d9d98f17de01eb0690df81f47120ba3767343"
          }
        })
        .then(responses => responses.json())
        .then( (data :DataProps) => {
          if ("error" in data){
            alert('Moeda não encontrada, verifique o nome e tente novamente...')
            navigate('/')
            return;
          }

          const price = Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD"
          })

          const priceCompact = Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            notation: "compact"
          })

          const resultData = {
            ...data.data, 
          formatedPrice: price.format(Number(data.data.priceUsd)),
          formatedMarket: priceCompact.format(Number(data.data.marketCapUsd)),
          formatedVolume: priceCompact.format(Number(data.data.volumeUsd24Hr))
          }

          setCoin(resultData)
          setLoading(false)

        })
      }catch(err){
        console.log(err)
        navigate('/')
      }
    }

    getCoin();
  }, [cripto])

  if (loading || !coin){
    return (
      <div className={styles.container}>
        <h3 className={styles.containerText}>Carregando página...</h3>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.containerText}>{coin?.name}</h1>
      <h1 className={styles.containerText}>{coin.symbol}</h1>

      <section className={styles.content}>
        <img 
        className={styles.logo}
        src={`https://assets.coincap.io/assets/icons/${coin.symbol.toLowerCase()}@2x.png`} 
        alt="Logo da cripto" 
        />

        <h1>{coin?.name} | {coin?.symbol}</h1>

        <p><strong>Preço: </strong>{coin?.formatedPrice}</p>

        <p><strong>Mercado: </strong>{coin?.formatedMarket}</p>

        <p><strong>Volume: </strong>{coin?.formatedVolume}</p>

        <p>
          <strong>Mudança 24h: </strong>
          <span 
          className={Number(coin?.changePercent24Hr) > 0 ? styles.profit : styles.loss}
          >
            {Number(coin.changePercent24Hr).toFixed(2)}%
          </span>
          </p>

      </section>

    </div>
  )
}