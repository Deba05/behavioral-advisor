from pydantic import BaseModel, Field


class FeatureVector(BaseModel):
    """
    Feature schema for ML classification.

    overspendRatio: 0–2   (1.0 = spends income)
    txnVolatility:  0–100 (std dev of monthly invest)
    meanInvestGapDays: days between invests
    equityBias: 0–1       (share of equity in investments)
    dipBuying: 0–1        (1 = always buys dips; 0 = never)
    """

    overspendRatio: float = Field(ge=0, le=2)
    txnVolatility: float = Field(ge=0)
    meanInvestGapDays: float = Field(ge=0)
    equityBias: float = Field(ge=0, le=1)
    dipBuying: float = Field(ge=0, le=1)
